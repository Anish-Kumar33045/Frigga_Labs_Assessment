const Issue = require("../models/Issue");

const buildFilters = (query, reporter) => {
  const filters = reporter ? { reporter } : {};

  if (query.category) filters.category = query.category;
  if (query.priority) filters.priority = query.priority;
  if (query.status) filters.status = query.status;
  if (query.q?.trim()) {
    const search = new RegExp(query.q.trim(), "i");
    filters.$or = [
      { title: search },
      { description: search },
      { location: search },
    ];
  }

  return filters;
};

const listIssues = async (req, res, next) => {
  try {
    const reporter = req.user.role === "STUDENT" ? req.user._id : undefined;
    const issues = await Issue.find(buildFilters(req.query, reporter))
      .populate("reporter", "name email")
      .sort({ createdAt: -1 });
    return res.json({ issues });
  } catch (error) {
    return next(error);
  }
};

const createIssue = async (req, res, next) => {
  try {
    const issue = await Issue.create({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      location: req.body.location,
      priority: req.body.priority,
      reporter: req.user._id,
    });

    await issue.populate("reporter", "name email");
    return res.status(201).json({ issue });
  } catch (error) {
    return next(error);
  }
};

const getIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id).populate("reporter", "name email");
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    if (
      req.user.role === "STUDENT" &&
      issue.reporter._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Permission denied" });
    }

    return res.json({ issue });
  } catch (error) {
    return next(error);
  }
};

const updateIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found" });
    if (issue.reporter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the reporter can edit this issue" });
    }
    if (issue.status === "Resolved") {
      return res.status(409).json({ message: "Resolved issues cannot be edited" });
    }

    for (const field of ["title", "description", "category", "location", "priority"]) {
      if (req.body[field] !== undefined) issue[field] = req.body[field];
    }
    await issue.save();
    await issue.populate("reporter", "name email");

    return res.json({ issue });
  } catch (error) {
    return next(error);
  }
};

const deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found" });
    if (issue.reporter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the reporter can delete this issue" });
    }
    if (issue.status === "Resolved") {
      return res.status(409).json({ message: "Resolved issues cannot be deleted" });
    }

    await issue.deleteOne();
    return res.json({ message: "Issue deleted" });
  } catch (error) {
    return next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    issue.status = req.body.status;
    await issue.save();
    await issue.populate("reporter", "name email");
    return res.json({ issue });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listIssues,
  createIssue,
  getIssue,
  updateIssue,
  deleteIssue,
  updateStatus,
};
