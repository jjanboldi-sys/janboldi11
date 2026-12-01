import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Role, TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/current-user.decorator';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';

const taskInclude = {
  creator: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true } },
} satisfies Prisma.TaskInclude;

type TaskWithUsers = Prisma.TaskGetPayload<{ include: typeof taskInclude }>;

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  // ---- helpers ----
  private isAdmin(user: AuthUser) {
    return user.role === Role.ADMIN;
  }

  // ADMIN бүгдийг, USER өөрийн үүсгэсэн / хуваарилагдсаныг л харна
  private visibility(user: AuthUser): Prisma.TaskWhereInput {
    return this.isAdmin(user) ? {} : { OR: [{ createdById: user.id }, { assignedToId: user.id }] };
  }

  private serialize(t: TaskWithUsers) {
    const { assignedToId, createdById, ...rest } = t;
    return { ...rest, assignedTo: assignedToId, createdBy: createdById };
  }

  private async getOrThrow(id: number) {
    const task = await this.prisma.task.findUnique({ where: { id }, include: taskInclude });
    if (!task) throw new NotFoundException('Даалгавар олдсонгүй');
    return task;
  }

  private canView(task: TaskWithUsers, user: AuthUser) {
    return this.isAdmin(user) || task.createdById === user.id || task.assignedToId === user.id;
  }

  private canEdit(task: TaskWithUsers, user: AuthUser) {
    return this.isAdmin(user) || task.createdById === user.id;
  }

  private async ensureUserExists(id: number) {
    const u = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!u) throw new BadRequestException('Хариуцагч DB-д бүртгэлгүй байна');
  }

  // ---- queries ----
  async findAll(q: QueryTasksDto, user: AuthUser) {
    const and: Prisma.TaskWhereInput[] = [this.visibility(user)];
    if (q.search) and.push({ title: { contains: q.search } });
    if (q.status) and.push({ status: q.status });
    if (q.priority) and.push({ priority: q.priority });
    if (q.assignedTo) and.push({ assignedToId: q.assignedTo });
    if (q.overdue) and.push({ status: { not: TaskStatus.DONE }, dueDate: { lt: new Date() } });

    const where: Prisma.TaskWhereInput = { AND: and };
    const page = q.page ?? 1;
    const limit = q.limit ?? 10;
    const orderBy = [
      { [q.sortBy ?? 'createdAt']: q.order ?? 'desc' },
      { id: 'desc' },
    ] as Prisma.TaskOrderByWithRelationInput[];

    const [total, items] = await Promise.all([
      this.prisma.task.count({ where }),
      this.prisma.task.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit, include: taskInclude }),
    ]);

    return {
      data: items.map((t) => this.serialize(t)),
      meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  async stats(user: AuthUser) {
    const base = this.visibility(user);
    const count = (extra: Prisma.TaskWhereInput) => this.prisma.task.count({ where: { AND: [base, extra] } });

    const [total, todo, inProgress, done, overdue] = await Promise.all([
      count({}),
      count({ status: TaskStatus.TODO }),
      count({ status: TaskStatus.IN_PROGRESS }),
      count({ status: TaskStatus.DONE }),
      count({ status: { not: TaskStatus.DONE }, dueDate: { lt: new Date() } }),
    ]);
    return { total, todo, inProgress, done, overdue };
  }

  async findOne(id: number, user: AuthUser) {
    const task = await this.getOrThrow(id);
    if (!this.canView(task, user)) throw new ForbiddenException('Энэ даалгаврыг харах эрхгүй');
    return this.serialize(task);
  }

  // ---- commands ----
  async create(dto: CreateTaskDto, user: AuthUser) {
    if (dto.assignedTo != null) await this.ensureUserExists(dto.assignedTo);

    const task = await this.prisma.task.create({
      data: {
        title: dto.title.trim(),
        description: dto.description ?? null,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        assignedToId: dto.assignedTo ?? null,
        createdById: user.id, // JWT-ээс, body-оос биш
        status: TaskStatus.TODO,
      },
      include: taskInclude,
    });
    return this.serialize(task);
  }

  async update(id: number, dto: UpdateTaskDto, user: AuthUser) {
    const task = await this.getOrThrow(id);
    if (!this.canEdit(task, user)) {
      throw new ForbiddenException('Зөвхөн үүсгэгч эсвэл ADMIN засна. Хариуцагч зөвхөн төлөв өөрчилнө');
    }
    if (dto.assignedTo != null) await this.ensureUserExists(dto.assignedTo);

    const data: Prisma.TaskUncheckedUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.priority !== undefined) data.priority = dto.priority;
    if (dto.dueDate !== undefined) data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.assignedTo !== undefined) data.assignedToId = dto.assignedTo;

    const updated = await this.prisma.task.update({ where: { id }, data, include: taskInclude });
    return this.serialize(updated);
  }

  async updateStatus(id: number, status: TaskStatus, user: AuthUser) {
    const task = await this.getOrThrow(id);
    if (!this.canView(task, user)) throw new ForbiddenException('Энэ даалгаврын төлөвийг өөрчлөх эрхгүй');
    const updated = await this.prisma.task.update({ where: { id }, data: { status }, include: taskInclude });
    return this.serialize(updated);
  }

  async remove(id: number, user: AuthUser) {
    const task = await this.getOrThrow(id);
    if (!this.canEdit(task, user)) throw new ForbiddenException('Зөвхөн үүсгэгч эсвэл ADMIN устгана');
    await this.prisma.task.delete({ where: { id } });
    return { message: 'Даалгавар устгагдлаа' };
  }
}
