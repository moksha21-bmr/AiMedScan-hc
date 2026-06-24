const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  process.env.DB_NAME     || "aimedscan",
  process.env.DB_USER     || "postgres",
  process.env.DB_PASSWORD || "",
  {
    host:    process.env.DB_HOST || "localhost",
    port:    parseInt(process.env.DB_PORT || "5432", 10),
    dialect: "postgres",
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle:    10000,
    },
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });   // auto-creates / updates tables
    console.log("✅ PostgreSQL connected and tables synced");
  } catch (err) {
    console.error("❌ PostgreSQL connection failed:", err.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
