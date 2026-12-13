const express = require("express");
const { body, param, query } = require("express-validator");
const { authenticate, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  listIssues,
  createIssue,
  getIssue,
  updateIssue,
  deleteIssue,
  updateStatus,
} = require("../controllers/issueController");

const router = express.Router();

const issueFields = [
  body("title").trim().isLength({ min: 3, max: 100 }).withMessage("Title must be 3 to 100 characters"),
  body("description").trim().isLength({ min: 10, max: 2000 }).withMessage("Description must be 10 to 2000 characters"),
  body("category").isIn(["Electrical", "Plumbing", "Internet", "Furniture", "Cleaning", "Other"]),
  body("location").trim().isLength({ min: 2, max: 150 }).withMessage("Location is required"),
  body("priority").isIn(["Low", "Medium", "High"]),
];

router.use(authenticate);

router.get(
  "/",
  [
    query("category").optional().isIn(["Electrical", "Plumbing", "Internet", "Furniture", "Cleaning", "Other"]),
    query("priority").optional().isIn(["Low", "Medium", "High"]),
    query("status").optional().isIn(["Open", "In Progress", "Resolved"]),
  ],
  validate,
  listIssues
);

router.post(
  "/",
  authorize("STUDENT"),
  issueFields,
  validate,
  createIssue
);

router.get("/:id", param("id").isMongoId(), validate, getIssue);

router.patch(
  "/:id",
  authorize("STUDENT"),
  param("id").isMongoId(),
  [
    body("title").optional().trim().isLength({ min: 3, max: 100 }),
    body("description").optional().trim().isLength({ min: 10, max: 2000 }),
    body("category").optional().isIn(["Electrical", "Plumbing", "Internet", "Furniture", "Cleaning", "Other"]),
    body("location").optional().trim().isLength({ min: 2, max: 150 }),
    body("priority").optional().isIn(["Low", "Medium", "High"]),
  ],
  validate,
  updateIssue
);

router.delete("/:id", authorize("STUDENT"), param("id").isMongoId(), validate, deleteIssue);

router.patch(
  "/:id/status",
  authorize("ADMIN"),
  param("id").isMongoId(),
  body("status").isIn(["Open", "In Progress", "Resolved"]),
  validate,
  updateStatus
);

module.exports = router;
