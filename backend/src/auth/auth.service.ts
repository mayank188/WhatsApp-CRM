import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { randomBytes } from "node:crypto";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  private async issueAccessToken(user: { id: string; email: string }) {
    return this.jwt.signAsync(
      { sub: user.id, email: user.email },
      {
        secret: this.config.getOrThrow<string>("JWT_ACCESS_SECRET"),
        expiresIn: (this.config.get<string>("JWT_ACCESS_TTL") ?? "15m") as any,
      },
    );
  }

  async register(input: RegisterDto) {
    const email = input.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException("An account with this email already exists");

    const passwordHash = await bcrypt.hash(input.password, 12);
    const slugBase = input.workspaceName
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "workspace";
    const slug = `${slugBase}-${randomBytes(3).toString("hex")}`;

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, displayName: input.displayName.trim(), passwordHash },
        select: { id: true, email: true, displayName: true, createdAt: true },
      });
      const workspace = await tx.workspace.create({
        data: {
          name: input.workspaceName.trim(),
          slug,
          members: { create: { userId: user.id, role: "OWNER" } },
        },
        select: { id: true, name: true, slug: true },
      });
      return { user, workspace };
    });

    return {
      ...result,
      accessToken: await this.issueAccessToken(result.user),
      tokenType: "Bearer",
    };
  }

  async getPublicUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, displayName: true, createdAt: true },
    });
    if (!user) throw new UnauthorizedException("User account is unavailable");
    return user;
  }

  async login(input: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase().trim() },
    });
    if (!user || user.disabledAt || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const [accessToken, membership] = await Promise.all([
      this.issueAccessToken(user),
      this.prisma.workspaceMember.findFirst({
        where: { userId: user.id },
        include: { workspace: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    return {
      user: { id: user.id, email: user.email, displayName: user.displayName },
      workspace: membership?.workspace ?? null,
      accessToken,
      tokenType: "Bearer",
    };
  }
}
