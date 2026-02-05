const express = require("express");
const router = express.Router();
const Employee = require("../models/Employee");
const { requireAuth } = require("../middleware/auth");

/**
 * GET /employees
 * List employees
 */
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, search, department, jobTitle } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (department) query.department = department;
    if (jobTitle) query.jobTitle = jobTitle;

    const employees = await Employee.find(query)
      .populate("department")
      .populate("supervisor")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Employee.countDocuments(query);

    res.json({
      total,
      page: Number(page),
      limit: Number(limit),
      data: employees,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /employees
 * Create employee
 */
router.post("/", requireAuth, async (req, res) => {
  try {
    const employeeData = {
      ...req.body,
      supervisor: req.body.supervisor || null,
    };

    const employee = new Employee(employeeData);
    await employee.save();

    res.redirect("/employees-ui");
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * GET /employees/:id
 * Get single employee
 */
router.get("/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate("department")
      .populate("supervisor");

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json(employee);
  } catch (error) {
    res.status(400).json({ message: "Invalid employee ID" });
  }
});

/**
 * PUT /employees/:id
 * Update employee
 */
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const { name, email, jobTitle } = req.body;

    if (!name || !email || !jobTitle) {
      return res.status(400).json({
        message: "Name, email, and job title are required",
      });
    }

    const updateData = {
      ...req.body,
      supervisor: req.body.supervisor || null,
    };

    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/employees-ui");
    }

    res.json({
      message: "Employee updated successfully",
      employee: updatedEmployee,
    });
  } catch (error) {
    res.status(400).json({
      message: "Invalid employee ID or data",
      error: error.message,
    });
  }
});

/**
 * DELETE /employees/:id
 * Delete employee
 */
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);

    if (!deletedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    if (req.headers.accept?.includes("text/html")) {
      return res.redirect("/employees-ui");
    }

    res.json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Invalid employee ID" });
  }
});

module.exports = router;
