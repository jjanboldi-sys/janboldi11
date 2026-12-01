import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import {
  ApiBearerAuth, ApiBadRequestResponse, ApiConflictResponse, ApiOperation,
  ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from '../common/public.decorator';
import { AuthUser, CurrentUser } from '../common/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Бүртгүүлэх (анхны эрх USER)' })
  @ApiBadRequestResponse({ description: 'Validation алдаа / нууц үг таарахгүй' })
  @ApiConflictResponse({ description: 'Email давхцсан' })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } }) // login rate limit: минутад 5
  @HttpCode(200)
  @Post('login')
  @ApiOperation({ summary: 'Нэвтэрч JWT access token авах' })
  @ApiUnauthorizedResponse({ description: 'Email эсвэл нууц үг буруу' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Өөрийн мэдээлэл' })
  @ApiUnauthorizedResponse({ description: 'Token байхгүй / хүчингүй' })
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}
