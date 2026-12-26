const mongoose = require('mongoose');

/**
 * Option Schema Definition
 * Defines the structure and validation for options in Question documents
 */
const optionSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      enum: ['A', 'B', 'C', 'D'],
      required: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: [500, 'Option text cannot exceed 500 characters'],
    },
    imageUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (value) => !value || /^https?:\/\//.test(value),
        message: 'Option image URL must start with http:// or https://',
      },
    },
  },
  { _id: false }
);

/**
 * Question Schema Definition
 * Defines the structure and validation for Question documents
 */
const questionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: [500, 'Question name cannot exceed 500 characters'],
    },
    imageUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (value) => !value || /^https?:\/\//.test(value),
        message: 'Image URL must start with http:// or https://',
      },
    },
    type: {
      type: String,
      enum: ['text', 'image'],
      default: 'image',
    },
    options: {
      type: [optionSchema],
      default: [],
      validate: {
        validator: (value) => value.length === 0 || value.length === 4,
        message: 'A question must contain exactly four options',
      },
    },
    answer: {
      type: String,
      enum: ['A', 'B', 'C', 'D'],
    },
    completed: {
      type: Boolean,
      default: true,
    },
    id: {
      type: Number,
      required: [true, 'Question ID is required'],
      unique: true, // This automatically creates a unique index
      min: [1, 'Question ID must be a positive number'],
    },
    category: {
      type: String,
      enum: ['quiz', 'assignment'],
      default: 'assignment',
    },
  },
  {
    // Add timestamps for createdAt and updatedAt
    timestamps: true,
    // Enable virtuals for JSON output
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Question Model
 * Represents a question in the quiz application
 */
const Question = mongoose.model('Question', questionSchema);

module.exports = Question;