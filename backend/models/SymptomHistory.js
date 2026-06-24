const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const SymptomHistory = sequelize.define(
  "SymptomHistory",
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
    predictedDiseases: {
      type:         DataTypes.JSONB,
      defaultValue: [],
    },
    severity: {
      type:      DataTypes.ENUM("mild", "moderate", "severe"),
      allowNull: true,
    },
  },
  { timestamps: true }
);

module.exports = SymptomHistory;
