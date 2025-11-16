const Joi = require('joi');

const parentRegisterSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  fullName: Joi.string().min(2).max(120).required(),
  phoneNumber: Joi.string().max(32).allow('', null),
});

const parentLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const childProfileSchema = Joi.object({
  firstName: Joi.string().min(2).max(60).required(),
  lastName: Joi.string().min(2).max(60).required(),
  age: Joi.number().integer().min(2).max(18).required(),
  gradeLevel: Joi.string().max(40).required(),
  interests: Joi.array().items(Joi.string().max(40)).default([]),
  faceEmbedding: Joi.alternatives()
    .try(
      Joi.array().items(Joi.number()).min(8),
      Joi.string().base64({ paddingRequired: true })
    )
    .optional(),
});

const faceEmbeddingSchema = Joi.object({
  faceEmbedding: Joi.alternatives()
    .try(
      Joi.array().items(Joi.number()).min(8),
      Joi.string().base64({ paddingRequired: true })
    )
    .required(),
});

const linkChildSchema = Joi.object({
  relationship: Joi.string().max(60).default('guardian'),
});

const updateProfileSchema = Joi.object({
  fullName: Joi.string().min(2).max(120),
  phoneNumber: Joi.string().max(32).allow('', null),
}).min(1);

module.exports = {
  parentRegisterSchema,
  parentLoginSchema,
  childProfileSchema,
  faceEmbeddingSchema,
  linkChildSchema,
  updateProfileSchema,
};
