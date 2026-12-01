import { Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { UsersService } from './users.service';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Roles } from '../common/roles.decorator';
import { AuthUser, CurrentUser } from '../common/current-user.decorator';

@ApiTags('users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token байхгүй / хүчингүй' })
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Хэрэглэгчдийн жагсаалт (ADMIN)' })
  @ApiForbiddenResponse({ description: 'ADMIN биш' })
  findAll() {
    return this.users.findAll();
  }

  @Get('assignees')
  @ApiOperation({ summary: 'Хариуцагч сонгох жагсаалт (id, name)' })
  assignees() {
    return this.users.assignees();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Хэрэглэгчийн мэдээлэл (ADMIN эсвэл өөрөө)' })
  @ApiForbiddenResponse({ description: 'Эрхгүй' })
  @ApiNotFoundResponse({ description: 'Олдсонгүй' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.users.findOne(id, user);
  }

  @Patch(':id/role')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Эрх өөрчлөх (ADMIN)' })
  @ApiForbiddenResponse({ description: 'ADMIN биш' })
  updateRole(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto, @CurrentUser() user: AuthUser) {
    return this.users.updateRole(id, dto.role, user);
  }
}
