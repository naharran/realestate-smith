import { Module } from '@nestjs/common';
import { ServerService } from './server/server.service';
import { MongoDbModule } from 'src/mongo-db/mongo-db.module';
import { OpenAIService } from './server/openai.service';

@Module({
  imports:[MongoDbModule],
  providers: [ServerService, OpenAIService],
  exports: [ServerService, OpenAIService]
})
export class ServerModule {}
