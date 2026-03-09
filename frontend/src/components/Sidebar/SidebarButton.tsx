import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable } from 'react-native';
import { useState } from 'react';
import Config from '../../utils/Config';

export default function SidebarButton({
  uri,
  onPress,
  hideSelected,
  isSelected = false,
  label,
}: {
  uri: string;
  onPress: () => void;
  hideSelected?: boolean;
  isSelected?: boolean;
  label?: string;
}) {
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);

  const showSelected = !hideSelected && isSelected;

  const showFocus = !hideSelected && !isSelected && focused;

  return (
    <Pressable
      style={[
        styles.button,
        showSelected && { backgroundColor: Config.SELECT_COLOR },
        showFocus && { backgroundColor: Config.SELECT_COLOR },
        !showSelected &&
          !showFocus &&
          hover && {
            backgroundColor: Config.HOVER_COLOR,
          },
      ]}
      aria-label={label || 'button'}
      onPress={() => {
        onPress();
        setFocused(false);
      }}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <Image source={{ uri }} style={styles.img} />
    </Pressable>
  );
}

const styles = EStyleSheet.create({
  button: {
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  img: {
    width: 26,
    height: 26,
    resizeMode: 'contain',
  },
});
