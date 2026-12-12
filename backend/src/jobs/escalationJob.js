import cron from "node-cron";
import ComplaintGroup from "../models/ComplaintGroup.js";
import Complaint from "../models/Complaint.js";

import {
  notifyAdmins,
  notifyDepartment
} from "../services/notificationService.js";

let running = false;
let lastReminder = new Map();

export default function startEscalationJob() {

  cron.schedule("* * * * *", async () => {

    if (running) return;

    running = true;

    try {

      const now = new Date();

      // Monitor critical complaints awaiting moderation

      const pendingCritical = await Complaint.find({

        urgency: "critical",

        moderationStatus: "pending",

        status: { $ne: "resolved" }

      }).select("_id complaintId");

      const activeIds = new Set(
        pendingCritical.map(item => item._id.toString())
      );

      for (const id of lastReminder.keys()) {

        if (!activeIds.has(id)) {
          lastReminder.delete(id);
        }

      }

      for (const complaint of pendingCritical) {

        const id = complaint._id.toString();

        const previous = lastReminder.get(id) || 0;

        // Repeat reminder every five minutes

        if (Date.now() - previous < 5 * 60 * 1000) {
          continue;
        }

        try {

          await notifyAdmins({

            title: "Unattended Critical Complaint",

            message:
              `${complaint.complaintId} requires immediate confidential human review.`,

            type: "critical",

            resourceId: complaint.complaintId

          });

          lastReminder.set(id, Date.now());

        } catch (error) {

          console.error(
            "Critical reminder failed:",
            error.message
          );

        }

      }

      // Escalate overdue complaint groups

      const overdue = await ComplaintGroup.find({

        deadline: { $lte: now },

        status: {
          $in: [
            "pending",
            "assigned",
            "in-progress"
          ]
        }

      });

      for (const item of overdue) {

        try {

          const group =
            await ComplaintGroup.findOneAndUpdate(

              {
                _id: item._id,

                deadline: { $lte: now },

                status: {
                  $in: [
                    "pending",
                    "assigned",
                    "in-progress"
                  ]
                }
              },

              {
                $set: {
                  status: "escalated",

                  priorityScore: 100,

                  escalationReason:
                    "Response deadline exceeded"
                }
              },

              { new: true }

            );

          if (!group) continue;

          await Complaint.updateMany(

            {
              _id: { $in: group.complaints },

              moderationStatus: "approved",

              status: { $ne: "resolved" }
            },

            {
              $set: {
                status: "escalated",
                priorityScore: 100
              }
            }

          );

          const data = {

            title: "Complaint Escalated",

            message:
              `${group.groupId} requires immediate review.`,

            type: group.urgency === "critical"
              ? "critical"
              : "warning",

            resourceId: group.groupId

          };

          const results = await Promise.allSettled([

            notifyAdmins(data),

            notifyDepartment(
              group.departmentId,
              data
            )

          ]);

          for (const result of results) {

            if (result.status === "rejected") {

              console.error(
                "Escalation notification failed:",
                result.reason
              );

            }

          }

          console.log(
            `ESCALATED: ${group.groupId}`
          );

        } catch (error) {

          console.error(
            "Group escalation failed:",
            error.message
          );

        }

      }

    } catch (error) {

      console.error(
        "Escalation job error:",
        error.message
      );

    } finally {

      running = false;

    }

  });

  console.log("Automatic escalation job started");

}