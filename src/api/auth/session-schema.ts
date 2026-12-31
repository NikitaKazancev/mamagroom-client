import { z } from 'zod'
import { roleKeys } from '@/utils/auth/auth'

export const rolesSchema = z.array(z.enum(roleKeys))
export const sessionSchema = z.object({ id: z.string().min(1), roles: rolesSchema })
