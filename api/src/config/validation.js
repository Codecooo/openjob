import Joi from 'joi';

export const uuid = Joi.string().guid({ version: ['uuidv4', 'uuidv5'] });

export const userSchema = Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
  email: Joi.string().trim().email().max(255).required(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string().valid('user').default('user'),
});

export const userUpdateSchema = Joi.object({
  name: Joi.string().trim().min(1).max(120).optional(),
  email: Joi.string().trim().email().max(255).optional(),
  password: Joi.string().min(8).max(128).optional(),
}).min(1);

export const companySchema = Joi.object({
  name: Joi.string().trim().min(1).max(160).required(),
  location: Joi.string().trim().min(1).max(160).required(),
  description: Joi.string().allow('', null).optional(),
});

export const categorySchema = Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
});

const jobFields = {
  company_id: uuid.required(),
  category_id: uuid.required(),
  title: Joi.string().trim().min(1).max(180).required(),
  description: Joi.string().min(1).required(),
  job_type: Joi.string().trim().min(1).max(40).required(),
  experience_level: Joi.string().trim().min(1).max(40).required(),
  location_type: Joi.string().trim().min(1).max(40).required(),
  location_city: Joi.string().trim().max(120).allow('', null),
  salary_min: Joi.number().min(0).allow(null),
  salary_max: Joi.number().min(0).allow(null),
  is_salary_visible: Joi.boolean(),
  status: Joi.string().valid('open', 'closed', 'close', 'draft').default('open'),
};

export const jobCreateSchema = Joi.object(jobFields);
export const jobUpdateSchema = Joi.object(Object.fromEntries(
  Object.entries(jobFields).map(([key, schema]) => [
    key,
    key === 'status'
      ? Joi.string().valid('open', 'closed', 'close', 'draft').optional()
      : schema.optional(),
  ]),
)).min(1);

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().max(255).required(),
  password: Joi.string().min(1).max(128).required(),
});

export const refreshSchema = Joi.object({
  refreshToken: Joi.string().min(1).required(),
});

export const applicationSchema = Joi.object({
  user_id: uuid.optional(),
  job_id: uuid.required(),
  status: Joi.string().valid('pending').default('pending'),
});

export const applicationUpdateSchema = Joi.object({
  status: Joi.string().valid('pending', 'reviewing', 'accepted', 'rejected').required(),
});
