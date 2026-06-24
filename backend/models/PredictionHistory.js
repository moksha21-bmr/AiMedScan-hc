const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const PredictionHistory = sequelize.define(
  "PredictionHistory",
  {
    id: {
      type:          DataTypes.INTEGER,
      primaryKey:    true,
      autoIncrement: true,
    },
    userId: {
      type:      DataTypes.INTEGER,
      allowNull: false,
    },
    symptoms: {
      type:         DataTypes.JSONB,
      allowNull:    false,
      defaultValue: [],
    },
    duration: {
      type:         DataTypes.STRING,
      defaultValue: "",
    },
    severity: {
      type:         DataTypes.ENUM("mild", "moderate", "severe"),
      defaultValue: "mild",
    },
    predictions: {
      type:         DataTypes.JSONB,
      defaultValue: [],
    },
    precautions: {
      type:         DataTypes.JSONB,
      defaultValue: [],
    },
    recommendations: {
      type:         DataTypes.JSONB,
      defaultValue: [],
    },
    timestamp: {
      type:         DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  { timestamps: true }
);

module.exports = PredictionHistory;
