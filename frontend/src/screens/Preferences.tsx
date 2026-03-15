import { View } from 'react-native';
import { Dropdown } from '../components/CustomDropdown';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../utils/Config';

type Lang = 'en' | 'el';

export default function Preferences() {
  const { i18n } = useTranslation();
  const [value, setValue] = useState<Lang>((localStorage.getItem('language') as Lang) ?? 'en');

  const onChange = async (lang: Lang) => {
    setValue(lang);
    await i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <View style={styles.container}>
      <Dropdown
        placeholder={'Language'}
        items={[
          { label: 'English', value: 'en' },
          { label: 'Greek', value: 'el' },
        ]}
        onChange={onChange}
        value={value}
        viewMode={false}
      />
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    width: 625,
    marginVertical: 40,
    backgroundColor: Config.ACCENT_COLOR,
    borderRadius: 15,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 10,
  },
});
