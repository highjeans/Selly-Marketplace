export type Notification = {
    id: string;
    title: string;
    body: string;
    button?: {
        toUrl: string;
        label: string;
    };
    read: boolean;
    sentAt: Date;
};
