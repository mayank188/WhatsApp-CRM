import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { JwtAuthGuard } from "./jwt-auth.guard";

type AuthenticatedRequest = Request & {
  user: { userId: string; email: string };
};

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  register(@Body() input: RegisterDto) {
    return this.auth.register(input);
  }

  @Post("login")
  login(@Body() input: LoginDto) {
    return this.auth.login(input);
  }

  @UseGuards(JwtAuthGuard)
  @Get("session")
  session(@Req() request: AuthenticatedRequest) {
    return this.auth.getSession(request.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post("logout")
  logout() {
    // Access tokens are short-lived and stateless. The frontend clears its
    // stored token after this response; server-side token revocation is a
    // follow-up requiring a revocation store or refresh-token sessions.
    return { success: true };
  }
}
