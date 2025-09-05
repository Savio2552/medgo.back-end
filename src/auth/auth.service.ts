import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && await this.usersService.validatePassword(password, user.password)) {
      const userObject = user as any;
      const { password, ...result } = userObject;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const userDoc = await this.usersService.findByEmail(loginDto.email);
    if (!userDoc || !(await this.usersService.validatePassword(loginDto.password, userDoc.password))) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const userId = userDoc['_id'] ? userDoc['_id'].toString() : userDoc['id'];
    
    const payload: JwtPayload = {
      sub: userId,
      email: userDoc.email,
      role: userDoc.role,
    };

    return {
      token: this.jwtService.sign(payload),
      user: {
        id: userId,
        email: userDoc.email,
        name: userDoc.name,
        role: userDoc.role,
      },
    };
  }

  async validateToken(payload: JwtPayload): Promise<User> {
    return this.usersService.findById(payload.sub);
  }
}
