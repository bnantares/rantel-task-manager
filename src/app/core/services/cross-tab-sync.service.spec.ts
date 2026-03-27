import { TestBed } from '@angular/core/testing';
import { CrossTabSyncService } from './cross-tab-sync.service';

class BroadcastChannelMock {
    postMessage = jasmine.createSpy('postMessage');
    close = jasmine.createSpy('close');
    onmessage: ((event: any) => void) | null = null;
}

describe('CrossTabSyncService', () => {
    let service: CrossTabSyncService;

    beforeEach(() => {
        (globalThis as any).BroadcastChannel = BroadcastChannelMock;

        TestBed.configureTestingModule({
            providers: [CrossTabSyncService]
        });

        service = TestBed.inject(CrossTabSyncService);
    });

    afterEach(() => {
        service.ngOnDestroy();
    });

    it('should call postMessage on broadcast', () => {
        const channel = (service as any).channel as BroadcastChannelMock;

        service.broadcast({ type: 'TEST' } as any);

        expect(channel.postMessage).toHaveBeenCalled();
    });
})