const express = require("express");
const router = express.Router();

const Department = require("../models/Department");
const Employee = require("../models/Employee");
const { requireAuth } = require("../middleware/auth");

router.get("/", (req, res) => {
  // if (!req.session.user) {
  //   return res.redirect("/auth/register");
  // }

  res.render("index");
});

/**
 * DEPARTMENTS UI
 */
router.get("/departments-ui", async (req, res) => {
  try {
    const departments = await Department.aggregate([
      {
        $lookup: {
          from: "employees",      // MongoDB collection name
          localField: "_id",
          foreignField: "department",
          as: "employees",
        },
      },
      {
        $addFields: {
          employeesCount: { $size: "$employees" },
        },
      },
    ]);

    res.render("departments/index", { departments });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error loading departments");
  }
});


router.get("/departments-ui/new", (req, res) => {
  res.render("departments/new");
});

router.get("/departments-ui/:id/edit", async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).send("Department not found");
    }
    res.render("departments/edit", { department });
  } catch (error) {
    res.status(500).send("Error loading department");
  }
});

/**
 * EMPLOYEES UI
 */
router.get("/employees-ui", requireAuth, async (req, res) => {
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
    if (jobTitle) query.jobTitle = { $regex: jobTitle, $options: "i" };

    const employees = await Employee.find(query)
      .populate("department")
      .populate("supervisor")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Employee.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const departments = await Department.find();

    res.render("employees/index", {
      employees,
      departments,
      page: Number(page),
      totalPages,
      search,
      department,
      jobTitle,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error loading employees");
  }
});



router.get("/employees-ui/new", async (req, res) => {
  try {
    const departments = await Department.find();
    const employees = await Employee.find();

    res.render("employees/new", { departments, employees });
  } catch (error) {
    res.status(500).send("Error loading employee form");
  }
});

router.get("/employees-ui/:id/edit", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).send("Employee not found");
    }

    const departments = await Department.find();
    const employees = await Employee.find({ _id: { $ne: req.params.id } });

    res.render("employees/edit", {
      employee,
      departments,
      employees,
    });
  } catch (error) {
    res.status(500).send("Error loading employee");
  }
});


router.get("/departments-ui/:id/employees", async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).send("Department not found");
    }

    const employees = await Employee.find({
      department: req.params.id,
    }).populate("department");

    res.render("departments/employees", {
      department,
      employees,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error loading department employees");
  }
});



module.exports = router;
