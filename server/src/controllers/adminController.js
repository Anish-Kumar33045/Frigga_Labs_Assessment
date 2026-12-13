const Issue = require("../models/Issue");
const User = require("../models/User");

const getStats = async (req, res, next) => {
  try {
    const [open, inProgress, resolved, total, students] = await Promise.all([
      Issue.countDocuments({ status: "Open" }),
      Issue.countDocuments({ status: "In Progress" }),
      Issue.countDocuments({ status: "Resolved" }),
      Issue.countDocuments(),
      User.countDocuments({ role: "STUDENT" }),
    ]);

    return res.json({
      stats: {
        total,
        open,
        inProgress,
        resolved,
        students,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getStats };
