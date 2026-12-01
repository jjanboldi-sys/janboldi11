import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const publicUser = { id: true, name: true, email: true, role: true } as const;

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Нууц үг таарахгүй байна');
    }
    const email = dto.email.trim().toLowerCase();
    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) throw new ConflictException('Энэ email бүртгэлтэй байна');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { name: dto.name.trim(), email, passwordHash, role: Role.USER },
      select: publicUser,
    });
    return this.buildResponse(user);
  }

  async login(dto: LoginDto) {
    const found = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } });
    const ok = found ? await bcrypt.compare(dto.password, found.passwordHash) : false;
    if (!found || !ok) throw new UnauthorizedException('Email эсвэл нууц үг буруу байна');

    return this.buildResponse({ id: found.id, name: found.name, email: found.email, role: found.role });
  }

  me(userId: number) {
    return this.prisma.user.findUnique({ where: { id: userId }, select: publicUser });
  }

  private async buildResponse(user: { id: number; name: string; email: string; role: Role }) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role });
    return { accessToken, user };
  }
}
