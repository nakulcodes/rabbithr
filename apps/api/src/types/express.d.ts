import { CurrentUser } from '@src/common/decorators/current-user.decorator';

declare global {
  namespace Express {
    interface Request {
      user?: CurrentUser;
      sessionToken?: string;
    }
  }
}
