const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Name is required'
    }),
    email: z
      .string({
        required_error: 'Email is required'
      })
      .email('Invalid email'),
    password: z
      .string({
        required_error: 'Password is required'
      })
      .min(6, 'Password must be at least 6 characters long')
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z
      .string({
        required_error: 'Email is required'
      })
      .email('Invalid email'),
    password: z.string({
      required_error: 'Password is required'
    })
  })
});

const forgotPasswordSchema = z.object({
  body: z.object({
    email: z
      .string({
        required_error: 'Email is required'
      })
      .email('Invalid email format')
  })
});

const resetPasswordSchema = z.object({
  body: z.object({
    token: z
      .string({
        required_error: 'Reset token is required'
      })
      .min(1, 'Reset token cannot be empty'),
    password: z
      .string({
        required_error: 'Password is required'
      })
      .min(6, 'Password must be at least 6 characters long')
      .max(100, 'Password must be less than 100 characters')
  })
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema
};