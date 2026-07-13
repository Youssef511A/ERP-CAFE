const Sale = require('../models/Sale');
const Order = require('../models/Order');
const Table = require('../models/Table');
const Inventory = require('../models/Inventory');

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private/Admin,Manager
const getSales = async (req, res, next) => {
  try {
    const query = {};

    // Filter by date range
    if (req.query.startDate || req.query.endDate) {
      query.date = {};
      if (req.query.startDate) {
        query.date.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        const endDate = new Date(req.query.endDate);
        endDate.setHours(23, 59, 59, 999);
        query.date.$lte = endDate;
      }
    }

    const sales = await Sale.find(query)
      .populate('orderId')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: sales.length,
      data: sales,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get daily sales summary
// @route   GET /api/sales/daily
// @access  Private/Admin,Manager
const getDailySales = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const result = await Sale.aggregate([
      {
        $match: {
          date: { $gte: today, $lt: tomorrow },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalSales: { $sum: 1 },
        },
      },
    ]);

    // Breakdown by payment method
    const paymentBreakdown = await Sale.aggregate([
      {
        $match: {
          date: { $gte: today, $lt: tomorrow },
        },
      },
      {
        $group: {
          _id: '$paymentMethod',
          total: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: result.length > 0 ? result[0].totalRevenue : 0,
        totalSales: result.length > 0 ? result[0].totalSales : 0,
        paymentBreakdown: paymentBreakdown.map((item) => ({
          method: item._id || 'unknown',
          total: item.total,
          count: item.count,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get weekly sales (last 7 days daily totals)
// @route   GET /api/sales/weekly
// @access  Private/Admin,Manager
const getWeeklySales = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyTotals = await Sale.aggregate([
      {
        $match: {
          date: { $gte: sevenDaysAgo, $lte: today },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$date' },
          },
          totalRevenue: { $sum: '$total' },
          totalSales: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Fill in missing days with zero
    const result = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const found = dailyTotals.find((dt) => dt._id === dateStr);
      result.push({
        date: dateStr,
        totalRevenue: found ? found.totalRevenue : 0,
        totalSales: found ? found.totalSales : 0,
      });
    }

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly sales (last 30 days daily totals)
// @route   GET /api/sales/monthly
// @access  Private/Admin,Manager
const getMonthlySales = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const dailyTotals = await Sale.aggregate([
      {
        $match: {
          date: { $gte: thirtyDaysAgo, $lte: today },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$date' },
          },
          totalRevenue: { $sum: '$total' },
          totalSales: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Fill in missing days with zero
    const result = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const found = dailyTotals.find((dt) => dt._id === dateStr);
      result.push({
        date: dateStr,
        totalRevenue: found ? found.totalRevenue : 0,
        totalSales: found ? found.totalSales : 0,
      });
    }

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get best selling items
// @route   GET /api/sales/best-sellers
// @access  Private/Admin,Manager
const getBestSellers = async (req, res, next) => {
  try {
    const bestSellers = await Sale.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 10 },
      {
        $project: {
          name: '$_id',
          totalQuantity: 1,
          totalRevenue: 1,
          _id: 0,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: bestSellers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/sales/dashboard
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's revenue
    const revenueResult = await Sale.aggregate([
      {
        $match: {
          date: { $gte: today, $lt: tomorrow },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
        },
      },
    ]);

    // Today's order count
    const todayOrderCount = await Order.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow },
    });

    // Active tables (occupied)
    const activeTables = await Table.countDocuments({ status: 'occupied' });

    // Low stock items count
    const allInventory = await Inventory.find();
    const lowStockCount = allInventory.filter(
      (item) => item.quantity <= item.minimumStock
    ).length;

    // Recent 5 orders
    const recentOrders = await Order.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        todayRevenue: revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0,
        todayOrders: todayOrderCount,
        activeTables,
        lowStockItems: lowStockCount,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSales,
  getDailySales,
  getWeeklySales,
  getMonthlySales,
  getBestSellers,
  getDashboardStats,
};
