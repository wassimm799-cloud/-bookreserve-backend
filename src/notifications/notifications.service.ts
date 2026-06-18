import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationDocument } from './schemas/notification.schema';
import { UsersService } from '../users/users.service';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
    private usersService: UsersService,
  ) {}

  async create(recipientId: string, title: string, message: string, type: string): Promise<NotificationDocument> {
    const notification = new this.notificationModel({
      recipient: recipientId,
      title,
      message,
      type,
    });
    return notification.save();
  }

  async notifyAdmins(title: string, message: string, type: string): Promise<void> {
    const admins = await this.usersService.findByRole('Admin');
    await Promise.all(
      admins.map(admin => this.create(admin._id.toString(), title, message, type)),
    );
  }

  async findByUser(userId: string): Promise<NotificationDocument[]> {
    return this.notificationModel
      .find({ recipient: userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .exec();
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationModel.countDocuments({ recipient: userId, read: false }).exec();
  }

  async markAsRead(id: string, userId: string): Promise<NotificationDocument | null> {
    return this.notificationModel
      .findOneAndUpdate({ _id: id, recipient: userId }, { read: true }, { new: true })
      .exec();
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationModel.updateMany({ recipient: userId, read: false }, { read: true }).exec();
  }
}
