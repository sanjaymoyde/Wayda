import winston from "winston";

const isProd = process.env.NODE_ENV === "production";

//  Common pretty format
const prettyFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaStr =
      Object.keys(meta).length > 0
        ? `\n   ${JSON.stringify(meta, null, 2)}`
        : "";
    return `${timestamp} [${level.toUpperCase()}]: ${message}${metaStr}`;
  })
);

const logger = winston.createLogger({
  level: "info",
  transports: [
    //  Error logs
    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
      format: prettyFormat,
    }),

    //  App logs (PRETTY)
    new winston.transports.File({
      filename: "logs/app.log",
      // format: prettyFormat,
    }),

    // Console logs
    new winston.transports.Console({
      format: isProd
        ? prettyFormat
        : winston.format.combine(
          winston.format.colorize({ all: true }),
          prettyFormat
        ),
    }),
  ],
});

export default logger;
