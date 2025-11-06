// base fields that should be in every document
const baseFields = {
  isActive: {
    type: Boolean,
    default: true,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Date,
  },
};

const defaultExclude = ['__v', 'createdAt', 'updatedAt', 'deletedAt', 'isDeleted', 'isActive'];

// base options for every schema
const baseOptions = {
  timestamps: true, // adds createdAt and updatedAt fields automatically
  toJSON: {
    virtuals: true,
    transform: function (doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      defaultExclude.forEach((field) => {
        delete ret[field];
      });
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: function (doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      defaultExclude.forEach((field) => {
        delete ret[field];
      });
      return ret;
    },
  },
};

module.exports = {
  baseFields,
  baseOptions,
};
