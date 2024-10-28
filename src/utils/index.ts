import * as bunyan from 'bunyan';

export const log = bunyan.createLogger({
  name: 'CD-IMAGE',
  serializers: {
    err: bunyan.stdSerializers.err,
  },
});