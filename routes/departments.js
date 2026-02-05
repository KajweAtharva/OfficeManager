const express = require("express");
const router = express.Router();
const Department = require("../models/Department");
const Employee = require("../models/Employee");
const { requireAuth } = require("../middleware/auth");

// GET /departments — list all departments
router.get("/departments-ui", async (req, res) => {
  try {
    const departments = await Department.aggregate([
      {
        $lookup: {
          from: "employees",              // collection name (plural, lowercase)
          localField: "_id",
          foreignField: "department",
          as: "employees",
        },
      },
      {
        $addFields: {
          employeeCount: { $size: "$employees" },
        },
      },
    ]);

    res.render("departments/index", { departments });
  } catch (error) {
    console.error(error);
    res.status(500).send("Failed to load departments");
  }
});


// POST /departments — create a new department
router.post("/", requireAuth, async (req, res) => {
  try {
    const department = new Department({
      name: req.body.name,
      description: req.body.description,
    });

    const savedDepartment = await department.save();
    res.redirect("/departments-ui");
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /departments/:id — get a single department
router.get("/:id", async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    res.json(department);
  } catch (error) {
    res.status(400).json({ message: "Invalid department ID" });
  }
});

// UPDATE department
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const { name, description } = req.body;

    // Basic validation
    if (!name || name.trim() === "") {
      return res.status(400).json({ message: "Department name is required" });
    }

    const updatedDepartment = await Department.findByIdAndUpdate(
      req.params.id,
      { name: name.trim(), description },
      { new: true, runValidators: true }
    );

    if (!updatedDepartment) {
      return res.status(404).json({ message: "Department not found" });
    }

    // UI request → redirect
    if (req.headers.accept && req.headers.accept.includes("text/html")) {
      return res.redirect("/departments-ui");
    }

    // API request → JSON
    res.json({
      message: "Department updated successfully",
      department: updatedDepartment,
    });
  } catch (error) {
    res.status(400).json({
      message: "Invalid department ID or update data",
      error: error.message,
    });
  }
});


// DELETE /departments/:id — delete a department
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const deletedDepartment = await Department.findByIdAndDelete(req.params.id);

    if (!deletedDepartment) {
      return res.status(404).json({ message: "Department not found" });
    }

    // If request came from browser form
    if (req.headers.accept && req.headers.accept.includes("text/html")) {
      return res.redirect("/departments-ui");
    }

    // If request came from API client
    res.json({ message: "Department deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Invalid department ID" });
  }
});



module.exports = router;
