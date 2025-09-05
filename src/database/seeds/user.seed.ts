import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from '../../users/entities/user.entity';

export async function seedUsers(userModel: Model<UserDocument>) {
  const existingUser = await userModel.findOne({ email: 'admin@clinic.com' });

  if (!existingUser) {
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    const adminUser = new userModel({
      email: 'admin@clinic.com',
      password: hashedPassword,
      name: 'Administrador',
      role: 'admin',
    });

    await adminUser.save();
    console.log('Usuário admin criado: admin@clinic.com / 123456');
  } else {
    console.log('Usuário admin já existe');
  }
}
