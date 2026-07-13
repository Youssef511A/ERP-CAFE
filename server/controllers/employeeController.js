const Employee = require('../models/Employee');
const User = require('../models/User');

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private/Admin
const getEmployees = async (req, res, next) => {
  try {
    const query = {};

    // Filter by active status
    if (req.query.active !== undefined) {
      query.isActive = req.query.active === 'true';
    } else {
      // By default show only active employees
      query.isActive = true;
    }

    const employees = await Employee.find(query)
      .populate('userId', 'name email role')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private/Admin
const getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id).populate(
      'userId',
      'name email role'
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found',
      });
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create employee
// @route   POST /api/employees
// @access  Private/Admin
const createEmployee = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      role,
      salary,
      shifts,
      createUserAccount,
      password,
    } = req.body;

    let userId = null;

    // Optionally create a user account for the employee
    if (createUserAccount) {
      const userRole = role === 'Manager' ? 'manager' : 'cashier';
      const user = await User.create({
        name,
        email,
        password: password || 'password123',
        role: userRole,
      });
      userId = user._id;
    }

    const employee = await Employee.create({
      userId,
      name,
      email,
      phone,
      role,
      salary,
      shifts: shifts || [],
    });

    // Populate userId before returning
    await employee.populate('userId', 'name email role');

    res.status(201).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private/Admin
const updateEmployee = async (req, res, next) => {
  try {
    let employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found',
      });
    }

    employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('userId', 'name email role');

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete employee (soft delete)
// @route   DELETE /api/employees/:id
// @access  Private/Admin
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found',
      });
    }

    // Soft delete - set isActive to false
    employee.isActive = false;
    await employee.save();

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee shifts
// @route   PUT /api/employees/:id/shifts
// @access  Private/Admin
const updateShift = async (req, res, next) => {
  try {
    const { shifts } = req.body;

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found',
      });
    }

    employee.shifts = shifts;
    await employee.save();

    await employee.populate('userId', 'name email role');

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  updateShift,
};
