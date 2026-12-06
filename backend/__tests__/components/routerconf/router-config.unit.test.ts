import express, { NextFunction, Request, Response, Router } from "express";
import { body } from "express-validator";
import request from "supertest";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import logger from "@src/components/logger/logger";
import { AuthenticationMiddleware } from "@src/middlewares/types";
import { RouterConfig, useDefineRouter } from "@src/components/routerconf/router-config";

describe('Router configurator', () => {
    let authMiddleware: AuthenticationMiddleware;
    let defineRouter: (config: RouterConfig[]) => Router;

    beforeEach(() => {
        authMiddleware = vi.fn();
        defineRouter = useDefineRouter(authMiddleware);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    function getRoutes(router: Router): Array<any> {
        return router.stack.map(r => r.route);
    }

    function assertRoute(routes: Array<any>, path: string, stackSize: number, method: string) {
        const currentRoute = routes.find(r => r.path === path);
        expect(currentRoute).toBeTruthy();
        expect(currentRoute.stack.length).toBe(stackSize);
        const currentStack = currentRoute.stack.find((s: any) => s.method.toLowerCase() === method.toLowerCase());
        expect(currentStack).toBeTruthy();
    }

    it('defineRouter shouldnt set auth middleware when route is public', () => {
        const path = '/';
        const method = 'GET';
        const router: Router = defineRouter([{ path, method, controller: vi.fn(), public: true }]);

        expect(router).toBeTruthy();

        const routes = getRoutes(router);

        expect(routes.length).toBe(1);
        assertRoute(routes, path, 1, method);
    });

    it('defineRouter should set auth middleware when route is not public', () => {
        const path = '/test';
        const method = 'GET';
        const router: Router = defineRouter([{ path, method, controller: vi.fn(), public: false }]);

        expect(router).toBeTruthy();

        const routes = getRoutes(router);
        expect(routes.length).toBe(1);
        assertRoute(routes, path, 2, method);
        routes[0].stack[0].handle({} as Request, {} as Response);
        expect(authMiddleware).toHaveBeenCalledOnce();
    });

    it('defineRouter should set auth middleware when routes public field is not defined', () => {
        const path = '/test/test1';
        const method = 'GET';
        const router: Router = defineRouter([{ path, method, controller: vi.fn() }]);

        expect(router).toBeTruthy();

        const routes = getRoutes(router);
        expect(routes.length).toBe(1);
        assertRoute(routes, path, 2, method);
        routes[0].stack[0].handle({} as Request, {} as Response);
        expect(authMiddleware).toHaveBeenCalledOnce();
    });

    it('defineRouter should set controller func', () => {
        const controllerFunc = vi.fn();
        const router: Router = defineRouter([{ path: '/controller/test', method: 'GET', controller: controllerFunc, public: true }]);

        const routes = getRoutes(router);
        expect(routes.length).toBe(1);
        expect(routes[0].stack.length).toBe(1);
        routes[0].stack[0].handle({} as Request, {} as Response);
        expect(controllerFunc).toHaveBeenCalledOnce();
    });

    it('defineRouter should support all http method', () => {
        const controllerFunc = vi.fn();
        const router: Router = defineRouter([
            { path: '/firstRoot', method: 'GET', controller: controllerFunc, public: true },
            { path: '/secondRoot', method: 'POST', controller: controllerFunc },
            { path: '/thirdRoot', method: 'PUT', controller: controllerFunc, public: true },
            { path: '/4thRoot', method: 'DELETE', controller: controllerFunc, public: true },
            { path: '/5thRoot', method: 'PATCH', controller: controllerFunc, public: true }
        ]);

        expect(router).toBeTruthy();

        const routes = getRoutes(router);

        expect(routes.length).toBe(5);
        assertRoute(routes, '/firstRoot', 1, 'GET');
        assertRoute(routes, '/secondRoot', 2, 'POST');
        assertRoute(routes, '/thirdRoot', 1, 'PUT');
        assertRoute(routes, '/4thRoot', 1, 'DELETE');
        assertRoute(routes, '/5thRoot', 1, 'PATCH');
    });

    it('defineRouter should set middlewares', () => {
        const testMiddleware = vi.fn();
        const router: Router = defineRouter([
            { path: '/test', method: 'GET', controller: vi.fn(), public: true, middlewares: [testMiddleware] },
            { path: '/test2', method: 'GET', controller: vi.fn(), public: false, middlewares: [testMiddleware] }
        ]);

        expect(router).toBeTruthy();

        const routes = getRoutes(router);

        expect(routes.length).toBe(2);
        assertRoute(routes, '/test', 2, 'GET');
        assertRoute(routes, '/test2', 3, 'GET');
        routes[0].stack[0].handle({} as Request, {} as Response);
        expect(testMiddleware).toHaveBeenCalledOnce();
        routes[1].stack[1].handle({} as Request, {} as Response);
        expect(testMiddleware).toHaveBeenCalledTimes(2);
    });

    it('should redact sensitive field values before logging validation errors', async () => {
        const loggerErrorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
        const router = defineRouter([{
            path: '/login',
            method: 'POST',
            public: true,
            middlewares: [body('password').isLength({ min: 8 })],
            controller: (req: Request, res: Response) => res.status(200).send()
        }]);

        const app = express();
        app.use(express.json());
        app.use(router);
        app.use((err: unknown, req: Request, res: Response, next: NextFunction) => res.status(400).send());

        await request(app).post('/login').send({ password: 'short' });

        expect(loggerErrorSpy).toHaveBeenCalledOnce();
        const loggedErrors = loggerErrorSpy.mock.calls[0][0] as Array<{ path: string, value: unknown }>;
        const passwordError = loggedErrors.find(e => e.path === 'password');
        expect(passwordError?.value).toBe('[REDACTED]');
    });
});