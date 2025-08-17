import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ServerModule } from './server/server.module';
import { MongoDbModule } from './mongo-db/mongo-db.module';

@Module({
  imports: [ServerModule, MongoDbModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
