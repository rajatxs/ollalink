import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export function PWAHandler() {
    const {
        needRefresh: [needRefresh],
        updateServiceWorker,
    } = useRegisterSW();
    const [open, setOpen] = useState(false);

    function reload() {
        updateServiceWorker(true); // force activation + reload
        setOpen(false);
    }

    function close() {
        setOpen(false);
    }

    useEffect(
        function () {
            if (needRefresh) {
                setOpen(true);
            }
        },
        [needRefresh],
    );

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Update available</DialogTitle>
                </DialogHeader>

                {needRefresh && <p>A new version of the app is available. Reload now?</p>}

                <DialogFooter>
                    <Button onClick={reload}>Reload</Button>
                    <Button variant="secondary" onClick={close}>
                        Later
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
