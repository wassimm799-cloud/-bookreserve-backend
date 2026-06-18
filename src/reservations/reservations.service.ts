import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Reservation, ReservationDocument } from './schemas/reservation.schema';
import { BooksService } from '../books/books.service';
import { MailService } from '../mail/mail.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectModel(Reservation.name) private reservationModel: Model<ReservationDocument>,
    private booksService: BooksService,
    private mailService: MailService,
    private notificationsService: NotificationsService,
  ) {}

  async create(userId: string, bookId: string, dueDate: Date): Promise<ReservationDocument> {
    // Validate book exists
    const book = await this.booksService.findOne(bookId);

    // Check if book has active reservations
    const activeReservation = await this.reservationModel
      .findOne({
        book: bookId as any,
        status: { $in: ['Pending', 'Active'] },
      })
      .exec();

    if (activeReservation) {
      throw new BadRequestException('This book is already reserved and not returned yet');
    }

    const reservation = new this.reservationModel({
      book: bookId,
      user: userId,
      status: 'Pending',
      dueDate,
    });

    await this.booksService.update(bookId, { availability: 'Reserved' });

    const saved = await (await reservation.save()).populate(['book', 'user']);

    const userName = (saved.user as any)?.name || 'Un utilisateur';
    const bookTitle = book.title;
    await this.notificationsService.notifyAdmins(
      'Nouvelle réservation',
      `${userName} a réservé « ${bookTitle} ».`,
      'reservation_created',
    );

    return saved;
  }

  async findAll(userId?: string, status?: string): Promise<ReservationDocument[]> {
    const query: any = {};
    if (userId) {
      query.user = userId;
    }
    if (status && status !== 'All') {
      query.status = status;
    }

    return this.reservationModel
      .find(query)
      .populate('book')
      .populate('user', 'name email role')
      .exec();
  }

  async findOne(id: string): Promise<ReservationDocument> {
    const reservation = await this.reservationModel
      .findById(id)
      .populate('book')
      .populate('user', 'name email role')
      .exec();

    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }
    return reservation;
  }

  async updateStatus(id: string, status: string): Promise<ReservationDocument> {
    const reservation = await this.findOne(id);
    const oldStatus = reservation.status;
    reservation.status = status;
    await reservation.save();

    // If reservation is Returned or Cancelled, make book available again
    if (status === 'Returned' || status === 'Cancelled') {
      await this.booksService.update((reservation.book as any)._id, { availability: 'Available' });
    } else {
      await this.booksService.update((reservation.book as any)._id, { availability: 'Reserved' });
    }

    const user = reservation.user as any;
    const book = reservation.book as any;

    if (oldStatus === 'Pending' && status === 'Active') {
      if (user?.email && book?.title) {
        await this.mailService.sendReservationAccepted(user.email, book.title, reservation.dueDate);
      }
    } else if (status === 'Cancelled' && user?.email && book?.title) {
      await this.mailService.sendReservationCancelled(user.email, book.title, true);
    } else if (status === 'Returned' && user?.email && book?.title) {
      await this.mailService.sendReservationReturned(user.email, book.title);
    }

    if (user?._id && book?.title) {
      const notifTitle = status === 'Active' ? 'Réservation acceptée'
        : status === 'Returned' ? 'Livre retourné'
        : status === 'Cancelled' ? 'Réservation annulée'
        : 'Réservation mise à jour';
      const notifMessage = status === 'Active' ? `Votre réservation de « ${book.title} » a été acceptée.`
        : status === 'Returned' ? `« ${book.title} » a été marqué comme retourné.`
        : status === 'Cancelled' ? `Votre réservation de « ${book.title} » a été annulée par l'admin.`
        : `Le statut de « ${book.title} » a changé vers ${status}.`;
      await this.notificationsService.create(user._id.toString(), notifTitle, notifMessage, 'status_changed');
    }

    return this.findOne(id);
  }

  async cancel(id: string, userId: string, userRole: string): Promise<ReservationDocument> {
    const reservation = await this.findOne(id);
    const reservationUserId = (reservation.user as any)?._id?.toString();
    const requesterId = userId.toString();

    // Check ownership unless admin
    if (reservationUserId !== requesterId && userRole !== 'Admin') {
      throw new UnauthorizedException('You can only cancel your own reservations');
    }

    reservation.status = 'Cancelled';
    await reservation.save();

    const book = reservation.book as any;
    await this.booksService.update(book._id, { availability: 'Available' });

    const user = reservation.user as any;
    if (user?.email && book?.title) {
      await this.mailService.sendReservationCancelled(user.email, book.title, userRole === 'Admin');
    }

    if (userRole !== 'Admin' && user?.name && book?.title) {
      await this.notificationsService.notifyAdmins(
        'Réservation annulée',
        `${user.name} a annulé sa réservation de « ${book.title} ».`,
        'reservation_cancelled',
      );
    }

    if (userRole === 'Admin' && user?._id && book?.title) {
      await this.notificationsService.create(
        user._id.toString(),
        'Réservation annulée',
        `Votre réservation de « ${book.title} » a été annulée par l'admin.`,
        'reservation_cancelled',
      );
    }

    return this.findOne(id);
  }
}
