const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const Order = require('./models/Order');
const Table = require('./models/Table');
const Inventory = require('./models/Inventory');
const Sale = require('./models/Sale');
const Employee = require('./models/Employee');

const seedDB = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');

    // Clear all collections
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await MenuItem.deleteMany({});
    await Order.deleteMany({});
    await Table.deleteMany({});
    await Inventory.deleteMany({});
    await Sale.deleteMany({});
    await Employee.deleteMany({});
    console.log('All collections cleared.');

    // ============================================
    // CREATE USERS
    // ============================================
    console.log('Creating users...');
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@cafe.com',
      password: 'admin123',
      role: 'admin',
    });

    const managerUser = await User.create({
      name: 'Sarah Manager',
      email: 'manager@cafe.com',
      password: 'manager123',
      role: 'manager',
    });

    const cashierUser = await User.create({
      name: 'John Cashier',
      email: 'cashier@cafe.com',
      password: 'cashier123',
      role: 'cashier',
    });

    console.log(`Created ${3} users.`);

    // ============================================
    // CREATE MENU ITEMS
    // ============================================
    console.log('Creating menu items...');
    const menuItems = await MenuItem.insertMany([
      // Coffee
      {
        name: 'Espresso',
        category: 'coffee',
        price: 3.5,
        description: 'Strong and bold single shot espresso',
        available: true,
      },
      {
        name: 'Cappuccino',
        category: 'coffee',
        price: 4.5,
        description: 'Espresso with steamed milk foam',
        available: true,
      },
      {
        name: 'Latte',
        category: 'coffee',
        price: 4.5,
        description: 'Espresso with steamed milk and light foam',
        available: true,
      },
      {
        name: 'Americano',
        category: 'coffee',
        price: 3.0,
        description: 'Espresso diluted with hot water',
        available: true,
      },
      {
        name: 'Mocha',
        category: 'coffee',
        price: 5.0,
        description: 'Espresso with chocolate and steamed milk',
        available: true,
      },
      {
        name: 'Flat White',
        category: 'coffee',
        price: 4.5,
        description: 'Double espresso with velvety steamed milk',
        available: true,
      },
      // Tea
      {
        name: 'Green Tea',
        category: 'tea',
        price: 3.0,
        description: 'Premium Japanese green tea',
        available: true,
      },
      {
        name: 'Earl Grey',
        category: 'tea',
        price: 3.0,
        description: 'Classic black tea with bergamot',
        available: true,
      },
      {
        name: 'Chamomile',
        category: 'tea',
        price: 3.5,
        description: 'Calming herbal chamomile infusion',
        available: true,
      },
      {
        name: 'Chai Latte',
        category: 'tea',
        price: 4.0,
        description: 'Spiced tea with steamed milk',
        available: true,
      },
      // Desserts
      {
        name: 'Chocolate Cake',
        category: 'desserts',
        price: 6.5,
        description: 'Rich dark chocolate layered cake',
        available: true,
      },
      {
        name: 'Cheesecake',
        category: 'desserts',
        price: 7.0,
        description: 'New York style creamy cheesecake',
        available: true,
      },
      {
        name: 'Tiramisu',
        category: 'desserts',
        price: 7.5,
        description: 'Italian coffee-flavored layered dessert',
        available: true,
      },
      {
        name: 'Croissant',
        category: 'desserts',
        price: 3.5,
        description: 'Buttery French pastry, freshly baked',
        available: true,
      },
      // Sandwiches
      {
        name: 'Club Sandwich',
        category: 'sandwiches',
        price: 8.5,
        description: 'Triple-decker with turkey, bacon, lettuce, and tomato',
        available: true,
      },
      {
        name: 'Grilled Cheese',
        category: 'sandwiches',
        price: 6.0,
        description: 'Classic grilled cheese with cheddar and mozzarella',
        available: true,
      },
    ]);
    console.log(`Created ${menuItems.length} menu items.`);

    // ============================================
    // CREATE TABLES
    // ============================================
    console.log('Creating tables...');
    const tableData = [];
    const capacities = [2, 4, 4, 6, 4, 2, 8, 4, 6, 4];
    for (let i = 1; i <= 10; i++) {
      tableData.push({
        number: i,
        capacity: capacities[i - 1],
        status: 'available',
      });
    }
    const tables = await Table.insertMany(tableData);
    console.log(`Created ${tables.length} tables.`);

    // ============================================
    // CREATE INVENTORY ITEMS
    // ============================================
    console.log('Creating inventory items...');
    const inventoryItems = await Inventory.insertMany([
      {
        itemName: 'Coffee Beans',
        category: 'Beverages',
        quantity: 50,
        unit: 'kg',
        minimumStock: 10,
        supplier: 'Bean Brothers Co.',
        lastRestocked: new Date(),
      },
      {
        itemName: 'Whole Milk',
        category: 'Dairy',
        quantity: 30,
        unit: 'liters',
        minimumStock: 5,
        supplier: 'Fresh Dairy Farm',
        lastRestocked: new Date(),
      },
      {
        itemName: 'Sugar',
        category: 'Condiments',
        quantity: 20,
        unit: 'kg',
        minimumStock: 3,
        supplier: 'Sweet Supply Ltd.',
        lastRestocked: new Date(),
      },
      {
        itemName: 'Paper Cups',
        category: 'Supplies',
        quantity: 500,
        unit: 'pieces',
        minimumStock: 100,
        supplier: 'EcoPack Supplies',
        lastRestocked: new Date(),
      },
      {
        itemName: 'Chocolate Powder',
        category: 'Beverages',
        quantity: 10,
        unit: 'kg',
        minimumStock: 2,
        supplier: 'Choco World Inc.',
        lastRestocked: new Date(),
      },
      {
        itemName: 'Vanilla Syrup',
        category: 'Beverages',
        quantity: 5,
        unit: 'liters',
        minimumStock: 1,
        supplier: 'Flavor House',
        lastRestocked: new Date(),
      },
      {
        itemName: 'Tea Leaves',
        category: 'Beverages',
        quantity: 15,
        unit: 'kg',
        minimumStock: 3,
        supplier: 'Oriental Tea Traders',
        lastRestocked: new Date(),
      },
      {
        itemName: 'Bread Loaves',
        category: 'Bakery',
        quantity: 20,
        unit: 'pieces',
        minimumStock: 5,
        supplier: 'Golden Bakery',
        lastRestocked: new Date(),
      },
    ]);
    console.log(`Created ${inventoryItems.length} inventory items.`);

    // ============================================
    // CREATE EMPLOYEES
    // ============================================
    console.log('Creating employees...');
    const employees = await Employee.insertMany([
      {
        userId: adminUser._id,
        name: 'Admin User',
        email: 'admin@cafe.com',
        phone: '555-0100',
        role: 'Admin',
        salary: 5000,
        hireDate: new Date('2023-01-15'),
        shifts: [
          { day: 'Monday', startTime: '08:00', endTime: '16:00' },
          { day: 'Tuesday', startTime: '08:00', endTime: '16:00' },
          { day: 'Wednesday', startTime: '08:00', endTime: '16:00' },
          { day: 'Thursday', startTime: '08:00', endTime: '16:00' },
          { day: 'Friday', startTime: '08:00', endTime: '16:00' },
        ],
        isActive: true,
      },
      {
        userId: managerUser._id,
        name: 'Sarah Manager',
        email: 'manager@cafe.com',
        phone: '555-0200',
        role: 'Manager',
        salary: 4000,
        hireDate: new Date('2023-03-20'),
        shifts: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00' },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
          { day: 'Friday', startTime: '09:00', endTime: '17:00' },
          { day: 'Saturday', startTime: '10:00', endTime: '14:00' },
        ],
        isActive: true,
      },
      {
        userId: cashierUser._id,
        name: 'John Cashier',
        email: 'cashier@cafe.com',
        phone: '555-0300',
        role: 'Cashier',
        salary: 2500,
        hireDate: new Date('2023-06-10'),
        shifts: [
          { day: 'Monday', startTime: '07:00', endTime: '15:00' },
          { day: 'Tuesday', startTime: '07:00', endTime: '15:00' },
          { day: 'Wednesday', startTime: '07:00', endTime: '15:00' },
          { day: 'Thursday', startTime: '07:00', endTime: '15:00' },
          { day: 'Friday', startTime: '07:00', endTime: '15:00' },
          { day: 'Saturday', startTime: '08:00', endTime: '16:00' },
          { day: 'Sunday', startTime: '08:00', endTime: '14:00' },
        ],
        isActive: true,
      },
    ]);
    console.log(`Created ${employees.length} employees.`);

    // ============================================
    // CREATE SAMPLE ORDERS AND SALES
    // ============================================
    console.log('Creating sample orders and sales...');

    const now = new Date();
    const createdOrders = [];
    const createdSales = [];

    // Helper: random date within last 7 days
    const randomDateWithinDays = (days) => {
      const date = new Date(now);
      date.setDate(date.getDate() - Math.floor(Math.random() * days));
      date.setHours(
        8 + Math.floor(Math.random() * 12),
        Math.floor(Math.random() * 60),
        Math.floor(Math.random() * 60)
      );
      return date;
    };

    // Helper: pick random items from menu
    const pickRandomItems = () => {
      const count = 1 + Math.floor(Math.random() * 4);
      const picked = [];
      const shuffled = [...menuItems].sort(() => 0.5 - Math.random());
      for (let i = 0; i < count && i < shuffled.length; i++) {
        const qty = 1 + Math.floor(Math.random() * 3);
        picked.push({
          menuItem: shuffled[i]._id,
          name: shuffled[i].name,
          price: shuffled[i].price,
          quantity: qty,
        });
      }
      return picked;
    };

    const orderTypes = ['dine-in', 'takeaway', 'delivery'];
    const paymentMethods = ['cash', 'card', 'mobile'];
    const statuses = ['pending', 'preparing', 'ready', 'completed', 'completed', 'completed'];
    const customerNames = [
      'Alice Johnson', 'Bob Smith', 'Carol White', 'David Brown',
      'Emma Davis', 'Frank Wilson', 'Grace Lee', 'Henry Taylor',
      'Ivy Martin', 'Jack Anderson', 'Kate Thomas', 'Leo Garcia',
      'Mia Robinson', 'Noah Clark', 'Olivia Lopez', 'Paul Hill',
      'Quinn Adams', 'Rose Baker', 'Sam Nelson', 'Tina Carter',
    ];

    const orderSeedData = [];

    for (let i = 0; i < 20; i++) {
      const items = pickRandomItems();
      const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const orderType = orderTypes[Math.floor(Math.random() * orderTypes.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
      const isPaid = status === 'completed' || Math.random() > 0.4;
      const orderDate = randomDateWithinDays(7);

      const orderData = {
        items,
        total: Math.round(total * 100) / 100,
        orderType,
        status,
        paymentMethod,
        paymentStatus: isPaid ? 'paid' : 'pending',
        customerName: customerNames[i % customerNames.length],
        createdBy: [adminUser._id, managerUser._id, cashierUser._id][
          Math.floor(Math.random() * 3)
        ],
        createdAt: orderDate,
      };

      // Add table number for dine-in
      if (orderType === 'dine-in') {
        orderData.tableNumber = 1 + Math.floor(Math.random() * 10);
      }

      // Add delivery details for delivery orders
      if (orderType === 'delivery') {
        orderData.deliveryAddress = `${100 + i} Main Street, Apt ${i + 1}`;
        orderData.customerPhone = `555-${String(1000 + i).padStart(4, '0')}`;
      }

      // Add notes to some orders
      if (Math.random() > 0.6) {
        const noteOptions = [
          'Extra hot please',
          'No sugar',
          'Oat milk instead',
          'Extra napkins',
          'Allergic to nuts',
          'Birthday celebration',
          'Rush order',
        ];
        orderData.notes = noteOptions[Math.floor(Math.random() * noteOptions.length)];
      }

      orderSeedData.push(orderData);
    }

    // Create orders one by one to preserve createdAt timestamps
    for (const data of orderSeedData) {
      const order = new Order(data);
      order.createdAt = data.createdAt; // Ensure date is preserved
      await order.save();
      createdOrders.push(order);

      // Create Sale record for completed + paid orders
      if (order.status === 'completed' && order.paymentStatus === 'paid') {
        const sale = await Sale.create({
          orderId: order._id,
          items: order.items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          })),
          total: order.total,
          paymentMethod: order.paymentMethod,
          date: order.createdAt,
        });
        createdSales.push(sale);
      }
    }

    console.log(`Created ${createdOrders.length} orders.`);
    console.log(`Created ${createdSales.length} sale records.`);

    // ============================================
    // SUMMARY
    // ============================================
    console.log('\n========================================');
    console.log('  SEED COMPLETE - Summary');
    console.log('========================================');
    console.log(`  Users:      ${3}`);
    console.log(`  Menu Items: ${menuItems.length}`);
    console.log(`  Tables:     ${tables.length}`);
    console.log(`  Inventory:  ${inventoryItems.length}`);
    console.log(`  Employees:  ${employees.length}`);
    console.log(`  Orders:     ${createdOrders.length}`);
    console.log(`  Sales:      ${createdSales.length}`);
    console.log('========================================');
    console.log('\nLogin Credentials:');
    console.log('  Admin:   admin@cafe.com / admin123');
    console.log('  Manager: manager@cafe.com / manager123');
    console.log('  Cashier: cashier@cafe.com / cashier123');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
