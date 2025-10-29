import { View, ViewStyle } from 'react-native-web';

interface Props {
  children: React.ReactNode;
  width?: number;
}

export default function WidthWrapper({ children, width }: Props) {
  const style: ViewStyle = {
    height: '100vh',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  };

  const innerStyle: ViewStyle = {
    height: '80%',
    width: width ?? '100%',
  };

  return (
    <View style={style}>
      <View style={innerStyle}>{children}</View>
    </View>
  );
}
