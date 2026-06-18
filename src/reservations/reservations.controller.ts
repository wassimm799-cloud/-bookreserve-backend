import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationStatusDto } from './dto/update-reservation-status.dto';

@Controller('reservations')
@UseGuards(JwtAuthGuard)
export class ReservationsController {
  constructor(private reservationsService: ReservationsService) {}

  @Post()
  async create(
    @Req() req: any,
    @Body() createReservationDto: CreateReservationDto,
  ) {
    const dueDate = new Date(createReservationDto.dueDate);
    return this.reservationsService.create(req.user.id, createReservationDto.bookId, dueDate);
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('status') status?: string,
  ) {
    // Regular users can only see their own reservations, Admin sees all
    const userId = req.user.role === 'Admin' ? undefined : req.user.id;
    return this.reservationsService.findAll(userId, status);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('Admin')
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateReservationStatusDto,
  ) {
    return this.reservationsService.updateStatus(id, updateStatusDto.status);
  }

  @Post(':id/cancel')
  async cancel(@Param('id') id: string, @Req() req: any) {
    return this.reservationsService.cancel(id, req.user.id, req.user.role);
  }
}
