import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { C, weekdays } from '@/constants/classmate';
import type { ClassItem } from '@/types/classmate';
import { durationInHours, timeInMinutes } from '@/utils/classmate';
import { Button, ClassCard, MiniWeekPreview, Segment } from '../components';
import { s } from '../styles';

type TimeFormat = '24-hour' | '12-hour';

export function ExportScreenView({
  classes,
  displayName,
  semester,
  day,
  selectedDate,
  timeFormat,
  format,
  daily,
  startHour,
  endHour,
  imageRef,
  onChangeDaily,
  onChangeFormat,
  onOpenClass,
  onExport,
}: {
  classes: ClassItem[];
  displayName: string;
  semester: string;
  day: number;
  selectedDate: Date;
  timeFormat: TimeFormat;
  format: 'PDF' | 'Image';
  daily: boolean;
  startHour: number;
  endHour: number;
  imageRef: React.RefObject<Svg | null>;
  onChangeDaily: (value: boolean) => void;
  onChangeFormat: (value: 'PDF' | 'Image') => void;
  onOpenClass: (item: ClassItem) => void;
  onExport: () => void;
}) {
  const exportDays = daily
    ? [{ name: weekdays[day], index: day }]
    : weekdays.map((name, index) => ({ name, index }));
  const selectedDayClasses = classes
    .filter((item) => item.days.includes(day))
    .sort((a, b) => timeInMinutes(a.start) - timeInMinutes(b.start));

  return (
    <>
      <Segment
        options={['Weekly preview', 'Daily preview']}
        value={daily ? 'Daily preview' : 'Weekly preview'}
        onChange={(value) => onChangeDaily(value === 'Daily preview')}
      />
      <View style={s.brandLine}>
        <Text style={s.link}>ClassMate</Text>
        <Text style={s.sub}>{displayName} · {semester}</Text>
      </View>
      {daily ? (
        <View style={s.card}>
          <Text style={s.h2}>{weekdays[day]}</Text>
          {selectedDayClasses.length > 0
            ? selectedDayClasses.map((item) => <ClassCard key={item.id} item={item} timeFormat={timeFormat} onPress={() => onOpenClass(item)} />)
            : <Text style={s.sub}>No classes</Text>}
        </View>
      ) : (
        <View style={s.card}>
          <MiniWeekPreview classes={classes} startHour={startHour} endHour={endHour} timeFormat={timeFormat} />
          <View style={s.legendWrap}>
            {classes.map((item) => (
              <Text key={item.id} style={s.legendItem}><Text style={{ color: item.color }}>● </Text>{item.subject}</Text>
            ))}
          </View>
        </View>
      )}

      <View pointerEvents="none" style={s.hiddenExport}>
        <Svg
          ref={imageRef}
          width={daily ? 320 : 1050}
          height={Math.max(720, (endHour - startHour) * 42 + 150)}
          viewBox={daily ? '0 0 320 720' : '0 0 1050 720'}>
          <Rect width={daily ? 320 : 1050} height={Math.max(720, (endHour - startHour) * 42 + 150)} fill={C.bg} />
          <SvgText x="40" y="55" fontSize="30" fontWeight="700" fill={C.blue}>
            ClassMate · {daily ? 'Daily' : 'Weekly'} timetable
          </SvgText>
          <SvgText x="40" y="82" fontSize="13" fill={C.muted}>
            {selectedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </SvgText>
          {exportDays.map(({ name }, index) => (
            <SvgText key={name} x={55 + index * 140} y="110" fontSize="16" fontWeight="700" fill={C.navy}>
              {name.slice(0, 3)}
            </SvgText>
          ))}
          {classes.flatMap((item) => item.days
            .filter((weekday) => exportDays.some((entry) => entry.index === weekday))
            .map((weekday) => {
              const column = exportDays.findIndex((entry) => entry.index === weekday);
              const x = 40 + column * 140;
              const y = 135 + Math.max(0, ((timeInMinutes(item.start) - startHour * 60) / 60) * 42);
              const height = Math.max(42, durationInHours(item.start, item.end) * 42);
              return (
                <React.Fragment key={`${item.id}-${weekday}`}>
                  <Rect x={x} y={y} width={126} height={height} rx={9} fill={`${item.color}25`} stroke={item.color} strokeWidth={2} />
                  <SvgText x={x + 8} y={y + 20} fontSize={13} fontWeight="700" fill={item.color}>
                    {item.subject.slice(0, 17)}
                  </SvgText>
                  <SvgText x={x + 8} y={y + 38} fontSize={11} fill={item.color}>
                    {item.start}–{item.end}
                  </SvgText>
                </React.Fragment>
              );
            }))}
        </Svg>
      </View>

      <Text style={s.h2}>Choose a format</Text>
      <View style={s.buttonRow}>
        <Button label="▧ Image" outline onPress={() => onChangeFormat('Image')} />
        <Button label="▤ PDF" outline onPress={() => onChangeFormat('PDF')} />
      </View>
      <Button label={`Export ${format}`} onPress={onExport} />
    </>
  );
}
