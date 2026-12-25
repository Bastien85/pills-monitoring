import { FlexWidget, ListWidget, TextWidget } from 'react-native-android-widget';

import i18n from '../i18n';
import { colors, medicationColors } from '../theme';
import type { Dose } from '../types';
import { toLocalTime } from '../utils/date.ts';

export const TODAY_WIDGET = 'Today';
export const TAKE_ACTION = 'TAKE';

function Header({ doses }: { doses: Dose[] }) {
  const total = doses.length;
  const taken = doses.filter(({ takenAt }) => takenAt).length;

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        width: 'match_parent',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 8,
      }}
    >
      <TextWidget
        text={i18n.t('today')}
        style={{ fontSize: 14, fontWeight: '700', color: colors.primary }}
      />
      <TextWidget
        text={total ? `${taken}/${total}` : ''}
        style={{ fontSize: 14, fontWeight: '700', color: colors.textMuted }}
      />
    </FlexWidget>
  );
}

function DoseButton({ dose }: { dose: Dose }) {
  const { medicationId, date, time, name, takenAt } = dose;

  if (takenAt) {
    return (
      <FlexWidget
        style={{
          width: 'match_parent',
          padding: 9,
          borderRadius: 16,
          alignItems: 'center',
          backgroundColor: colors.successSurface,
        }}
      >
        <TextWidget
          text={`✓ ${i18n.t('takenAt')} ${toLocalTime(new Date(takenAt))}`}
          maxLines={1}
          style={{ fontSize: 14, fontWeight: '700', color: colors.success }}
        />
      </FlexWidget>
    );
  }

  return (
    <FlexWidget
      clickAction={TAKE_ACTION}
      clickActionData={{ medicationId, date, time }}
      accessibilityLabel={i18n.t('todayScreen.takeLabel', { name, time })}
      style={{
        width: 'match_parent',
        padding: 9,
        borderRadius: 16,
        alignItems: 'center',
        backgroundColor: colors.primary,
      }}
    >
      <TextWidget
        text={i18n.t('take')}
        maxLines={1}
        style={{ fontSize: 14, fontWeight: '700', color: colors.onPrimary }}
      />
    </FlexWidget>
  );
}

function DoseRow({ dose }: { dose: Dose }) {
  return (
    <FlexWidget
      style={{ width: 'match_parent', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 10 }}
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          paddingBottom: 6,
        }}
      >
        <FlexWidget
          style={{
            width: 8,
            height: 20,
            borderRadius: 4,
            marginRight: 8,
            backgroundColor: medicationColors[dose.color],
          }}
        />
        <FlexWidget style={{ flex: 1 }}>
          <TextWidget
            text={dose.name}
            maxLines={1}
            truncate="END"
            style={{ fontSize: 16, fontWeight: '700', color: colors.text }}
          />
        </FlexWidget>
        <TextWidget
          text={dose.time}
          style={{ fontSize: 14, marginLeft: 8, color: colors.textMuted }}
        />
      </FlexWidget>
      <DoseButton dose={dose} />
    </FlexWidget>
  );
}

function Empty() {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        width: 'match_parent',
        flex: 1,
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <TextWidget
        text={i18n.t('todayScreen.emptyTitle')}
        style={{ fontSize: 16, fontWeight: '700', textAlign: 'center', color: colors.text }}
      />
    </FlexWidget>
  );
}

const renderRow = (dose: Dose) => <DoseRow key={`${dose.medicationId}-${dose.time}`} dose={dose} />;

export function TodayWidget({ doses }: { doses: Dose[] }) {
  // Doses still to take come first, so that they are visible without scrolling.
  const sortedDoses = [
    ...doses.filter(({ takenAt }) => !takenAt),
    ...doses.filter(({ takenAt }) => takenAt),
  ];

  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        borderRadius: 28,
        backgroundColor: colors.surface,
      }}
    >
      <Header doses={doses} />
      {doses.length ? <ListWidget>{sortedDoses.map(renderRow)}</ListWidget> : <Empty />}
    </FlexWidget>
  );
}
