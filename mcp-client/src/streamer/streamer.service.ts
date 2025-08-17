import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

@Injectable()
export class StreamerService {
     private subjectMap = new Map<string, Subject<string>>();

  createStream(id: string) {
    const subject = new Subject<string>();
    this.subjectMap.set(id, subject);
    return subject.asObservable();
  }

  pushToStream(id: string, message: string) {
    this.subjectMap.get(id)?.next(message);
  }

  endStream(id: string) {
    this.subjectMap.get(id)?.complete();
    this.subjectMap.delete(id);
  }
}
