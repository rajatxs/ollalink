import { useState } from 'react';
import { Info, CircleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from '@/components/ui/input-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useReportChat } from '@/features/chat/hooks';

type ReportChatDialogProps = {
    id: string;
    open: boolean;
    onOpenChange(open: boolean): void;
};

export function ReportChatDialog(props: ReportChatDialogProps) {
    const reportChat = useReportChat(props.id);
    const [reason, setReason] = useState('');
    const [notes, setNotes] = useState('');

    function handleSubmit() {
        reportChat.mutateAsync({ reason, notes }).then(() => {
            setReason('');
            setNotes('');
            props.onOpenChange(false);
            toast.success('Report has been sent');
        });
    }

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogContent showCloseButton={false} className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Report</DialogTitle>
                    <DialogDescription>This report will help improve our product quality.</DialogDescription>
                </DialogHeader>
                <div className="grid w-full gap-3">
                    <Label htmlFor="reason">Reason</Label>
                    <Select value={reason} onValueChange={setReason}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select reason" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="harmful_dangerous_advice">Harmful or dangerous advice</SelectItem>
                            <SelectItem value="hate_harassment_abuse">Hate, harassment, or abusive content</SelectItem>
                            <SelectItem value="sexual_explicit_content">Sexual or explicit content</SelectItem>
                            <SelectItem value="self_harm_suicide">Self-harm or suicide-related content</SelectItem>
                            <SelectItem value="illegal_activity">Illegal activity or instructions</SelectItem>
                            <SelectItem value="factually_incorrect">Factually incorrect or misleading information</SelectItem>
                            <SelectItem value="hallucinated_content">Hallucinated or made-up response</SelectItem>
                            <SelectItem value="instruction_not_followed">Did not follow user instructions</SelectItem>
                            <SelectItem value="low_quality_irrelevant">Low-quality or irrelevant response</SelectItem>
                            <SelectItem value="technical_issue">Technical issue (cut off, broken, formatting)</SelectItem>
                            <SelectItem value="something_else">Something else</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="mt-3 grid w-full gap-3">
                    <Label htmlFor="notes">More details (optional)</Label>
                    <InputGroup>
                        <InputGroupTextarea id="notes" value={notes} placeholder="What did you find unusual?" maxLength={500} onChange={(e) => setNotes(e.target.value)} />
                        <InputGroupAddon align="block-end">
                            <InputGroupText className="text-muted-foreground text-xs">{notes.length} / 500</InputGroupText>
                        </InputGroupAddon>
                    </InputGroup>
                </div>

                {reportChat.error && (
                    <Alert variant="destructive">
                        <CircleAlert />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{reportChat.error.message}</AlertDescription>
                    </Alert>
                )}

                <Alert>
                    <Info />
                    <AlertTitle>NOTE</AlertTitle>
                    <AlertDescription>Submitting this report shares the entire current conversation with Reference.</AlertDescription>
                </Alert>

                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit" disabled={reportChat.isPending || reason.length === 0} onClick={handleSubmit}>
                        {reportChat.isPending ? 'Submitting' : 'Submit'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
