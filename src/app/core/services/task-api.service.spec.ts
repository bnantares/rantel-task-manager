import { TestBed } from "@angular/core/testing";
import { provideHttpClientTesting, HttpTestingController } from "@angular/common/http/testing";
import { TaskApiService } from "./task-api.service"

describe('TaskApiService', () => {
    let service: TaskApiService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                TaskApiService,
                provideHttpClientTesting(),
            ],
        });

        service = TestBed.inject(TaskApiService);
        httpMock = TestBed.inject(HttpTestingController)
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('Should create the service', () => {
        expect(service).toBeTruthy()
    });

    it("Should return 1 task successfully", () => {
        service.getTask('1').subscribe((result) => {
                expect(result.id).toBe('1')
            }
        )
        const req = httpMock.expectOne('http://localhost:3000/tasks/1');
        expect(service.loading()).toBe(true)
        req.flush({ id: '1', title: 'Test Task' })
        expect(service.loading()).toBe(false)
    })

    it('Should return an error: "Задача не найдена"', () => {
        service.getTask('1').subscribe({
            next: (result) => {
                
            },
            error: (err) => {
                expect(err).toBeDefined();
                expect(service.error()).toBe('Задача не найдена')
            }
        })
        expect(service.loading()).toBe(true)
        const req = httpMock.expectOne('http://localhost:3000/tasks/1');
        req.flush(
            { message: 'Oops!' },
            { status: 404, statusText: 'Server Error' }
        )
        expect(service.loading()).toBe(false)
    })
})