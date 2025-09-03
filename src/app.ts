import bodyParser from 'body-parser';
import { defaultMetadataStorage } from 'class-transformer/cjs/storage';
import { validationMetadatasToSchemas } from 'class-validator-jsonschema';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import session from 'express-session';
import fs from 'fs';
import http from 'http';
import morgan from 'morgan';
import 'reflect-metadata';
import { getMetadataArgsStorage, useContainer as rcUseContainer, useExpressServer } from 'routing-controllers';
import { routingControllersToSpec } from 'routing-controllers-openapi';
import swaggerUi from 'swagger-ui-express';
import Container from 'typedi';
import { createConnection } from 'typeorm';

// Import fs module
import { __ROOT_DIR__, EnvironmentConfig, JwtConfig, LogConfig } from '@/config';
import ErrorMiddleware from '@/middlewares/error.middleware';

import LoggerMixing from './common/base/logger-mixing';
import dbConnection from './db';

class App extends LoggerMixing {
  public app: express.Application;
  public server: http.Server;
  public env: string;
  public port: string | number;
  protected loggerName = 'ROOT';

  constructor(options: any) {
    super();
    this.app = express();
    this.app.use(bodyParser.json({ limit: '50mb' }));
    this.app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
    this.server = http.createServer(this.app);
    this.env = EnvironmentConfig.NODE_ENV || 'development';
    this.port = EnvironmentConfig.PORT || 3000;

    this.initializeDatabase();
    this.initializeTypeDI();
    this.initializeMiddlewares();
    this.initializeRoutes(options.controllers);
    this.initializeSwagger(options.controllers);
    this.initializeErrorHandling();
    this.initializeHome();
  }

  public listen() {
    this.server.listen(this.port, () => {
      this.logger.info('=================================');
      this.logger.info(`🚀 App listening on the port ${this.port}`);
      this.logger.info('=================================');
    });
  }

  public initializeHome() {
    this.app.get('/', (_, response) => response.send('OK'));
  }

  public getServer() {
    return this.app;
  }

  private initializeDatabase() {
    createConnection(dbConnection);
  }

  private initializeMiddlewares() {
    console.log(EnvironmentConfig.CORS_CREDENTIALS);
    this.app.use(
      morgan(LogConfig.LOG_FORMAT, {
        stream: {
          write: (message: string) => {
            this.logger.info(message.substring(0, message.lastIndexOf('\n')));
          },
        },
      }),
    );
    this.app.use(
      cors({
        origin: [EnvironmentConfig.CORS_ORIGIN_ADMIN, EnvironmentConfig.CORS_ORIGIN_CLIENT],
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: EnvironmentConfig.CORS_CREDENTIALS,
      }),
    );

    this.app.use(compression());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(cookieParser());
    this.app.use(
      session({
        secret: JwtConfig.JWT_SECRET,
        resave: false,
        saveUninitialized: true,
      }),
    );
  }

  private initializeTypeDI() {
    rcUseContainer(Container);
  }

  private initializeRoutes(controllers: Function[]) {
    useExpressServer(this.app, {
      routePrefix: EnvironmentConfig.API_PREFIX,
      controllers: controllers,
      defaultErrorHandler: false,
    });
  }

  private initializeSwagger(controllers: Function[]) {
    if (EnvironmentConfig.NODE_ENV === 'production') {
      return;
    }

    const schemas = validationMetadatasToSchemas({
      classTransformerMetadataStorage: defaultMetadataStorage,
      refPointerPrefix: '#/components/schemas/',
    }) as any;

    const routingControllersOptions = {
      routePrefix: EnvironmentConfig.API_PREFIX,
      controllers: controllers,
    };

    const storage = getMetadataArgsStorage();
    let spec = routingControllersToSpec(storage, routingControllersOptions, {
      components: {
        schemas,
        securitySchemes: {
          bearerAuth: {
            scheme: 'bearer',
            type: 'http',
          },
        },
      },
      info: {
        description: 'Generated with `routing-controllers-openapi`',
        title: 'MyFrens Swagger APIs',
        version: '1.0.0',
      },
    });

    // Load override_swagger.json
    const overridePath = `${__ROOT_DIR__}/docs/override_swagger.json`;
    if (fs.existsSync(overridePath)) {
      try {
        const override = JSON.parse(fs.readFileSync(overridePath, 'utf-8'));
        spec = { ...spec, ...override }; // Merge with override
      } catch (error) {
        this.logger.error('Error reading or parsing override_swagger.json:', error);
      }
    }

    this.app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
  }

  private initializeErrorHandling() {
    this.app.use(ErrorMiddleware);
  }
}

export default App;
