import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";

import { today } from "@/lib/dates";

import { REMINDER_KIND } from "./reminder-scheduler";

function isReminderTap(response: Notifications.NotificationResponse): boolean {
  return (
    response.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER &&
    response.notification.request.content.data?.kind === REMINDER_KIND
  );
}

function openTodayInJournal(): void {
  const date = today();
  if (router.canDismiss()) {
    router.dismissTo({ pathname: "/", params: { date } });
    return;
  }
  router.setParams({ date });
}

export function useReminderTaps(): void {
  useEffect(() => {
    const launchResponse = Notifications.getLastNotificationResponse();
    if (launchResponse && isReminderTap(launchResponse)) {
      Notifications.clearLastNotificationResponse();
    }
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      if (!isReminderTap(response)) {
        return;
      }
      Notifications.clearLastNotificationResponse();
      openTodayInJournal();
    });
    return () => subscription.remove();
  }, []);
}
