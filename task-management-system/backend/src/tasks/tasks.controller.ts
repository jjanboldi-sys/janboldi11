import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiForbiddenResponse, ApiNotFoundResponse,
  ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { AuthUser, CurrentUser } from '../common/current-user.decorator';

@ApiTags('tasks')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token байхгүй / хүчингүй' })
@Controller('tasks')
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'Жагсаалт: хайлт, filter, эрэмбэ, pagination' })
  findAll(@Query() query: QueryTasksDto, @CurrentUser() user: AuthUser) {
    return this.tasks.findAll(query, user);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Dashboard статистик (USER: өөрийнх, ADMIN: нийт)' })
  stats(@CurrentUser() user: AuthUser) {
    return this.tasks.stats(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Даалгаврын дэлгэрэнгүй' })
  @ApiForbiddenResponse({ description: 'Харах эрхгүй' })
  @ApiNotFoundResponse({ description: 'Олдсонгүй' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.tasks.findOne(id, user);
  }

  @Post()
  @ApiOperation({ summary: 'Даалгавар үүсгэх (анхны төлөв TODO)' })
  @ApiBadRequestResponse({ description: 'Validation алдаа / хариуцагч олдсонгүй' })
  create(@Body() dto: CreateTaskDto, @CurrentUser() user: AuthUser) {
    return this.tasks.create(dto, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Засварлах (үүсгэгч / ADMIN)' })
  @ApiForbiddenResponse({ description: 'Эрхгүй' })
  @ApiNotFoundResponse({ description: 'Олдсонгүй' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto, @CurrentUser() user: AuthUser) {
    return this.tasks.update(id, dto, user);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Төлөв өөрчлөх (үүсгэгч / хариуцагч / ADMIN)' })
  @ApiForbiddenResponse({ description: 'Эрхгүй' })
  @ApiNotFoundResponse({ description: 'Олдсонгүй' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStatusDto, @CurrentUser() user: AuthUser) {
    return this.tasks.updateStatus(id, dto.status, user);
  }

  @Delete(':id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Устгах (үүсгэгч / ADMIN)' })
  @ApiForbiddenResponse({ description: 'Эрхгүй' })
  @ApiNotFoundResponse({ description: 'Олдсонгүй' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.tasks.remove(id, user);
  }
}
