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
  @Get("me")
  async me(@Req() request: AuthenticatedRequest) {
    return {
      user: await this.authenticatedUser(request.user.userId),
    };
  }

  private async authenticatedUser(userId: string) {
    // The service returns only public profile fields; password hashes never leave the database layer.
    return this.auth.getPublicUser(userId);
  }
}
