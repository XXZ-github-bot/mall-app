import { Controller, Get, Post, Req, Body, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OrderService } from './order.service';

@Controller('order')
@UseGuards(AuthGuard('jwt'))
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@Req() req: any, @Body() body: { productId: number; price: number }) {
    return this.orderService.createOrder(req.user.userId, body.productId, body.price);
  }

  @Get('buyer')
  getBuyerOrders(@Req() req: any) {
    // ⭐ 修复 TS2339：调用 Service 中定义好的 findByBuyer
    return this.orderService.findByBuyer(req.user.userId);
  }

  @Get('seller')
  getSellerOrders(@Req() req: any) {
    // ⭐ 修复 TS2339：调用 Service 中定义好的 findBySeller
    return this.orderService.findBySeller(req.user.userId);
  }

  @Post(':id/complete')
  complete(@Param('id') id: string, @Req() req: any) {
    return this.orderService.completeOrder(Number(id), req.user.userId);
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string, @Req() req: any) {
    return this.orderService.cancelOrder(Number(id), req.user.userId);
  }
}