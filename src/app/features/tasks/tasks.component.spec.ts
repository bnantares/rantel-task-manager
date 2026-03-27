import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TasksComponent } from './tasks.component';

describe('Tasks component', () => {
    let component: TasksComponent;
    let fixture: ComponentFixture<TasksComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TasksComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(TasksComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should open modal when button "Новая задача" is clicked', () => {
        spyOn(component, 'openCreateDialog');

        const button = fixture.nativeElement.querySelector('[data-testid="create-task-btn"]');
        button.click();

        expect(component.openCreateDialog).toHaveBeenCalled()
    })
})