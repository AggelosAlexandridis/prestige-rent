import EStyleSheet from 'react-native-extended-stylesheet';
import { Image, Pressable, Text, View } from 'react-native';
import like from '../assets/like.svg';
import like_red from '../assets/like_red.svg';
import { queryClient, useAppMutation } from '../Utils/Api';

interface CarProps {
  item: any;
  index: number;
}

export default function Car(props: CarProps) {
  const addLike = useAppMutation({
    path: 'likes',
    params: { car_id: props?.item?.id },
    mutationOptions: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        queryClient.invalidateQueries({ queryKey: ['likes'] });
      },
      onError: (error: any) => {
        console.log('Error', error);
      },
    },
  });

  const deleteLike = useAppMutation({
    method: 'delete',
    path: `likes?car_id=${props?.item?.id}`,
    params: {},
    mutationOptions: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        queryClient.invalidateQueries({ queryKey: ['likes'] });
      },
      onError: (error: any) => {
        console.log('Error', error);
      },
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <View style={styles.availability}>
          <Text style={styles.availableText}>
            {props?.item?.available ? 'Available' : 'Booked'}
          </Text>
        </View>
        <Pressable
          style={{}}
          onPress={() => (props?.item?.liked ? deleteLike.mutate({}) : addLike.mutate({}))}
        >
          <Image source={{ uri: props?.item?.liked ? like_red : like }} style={styles.like} />
        </Pressable>
      </View>
      <View style={styles.middle}>
        <Image source={{ uri: props?.item?.path }} style={styles.carImage} />
      </View>
      <View style={styles.bottom}>
        <View style={styles.left}>
          <Text style={styles.backgroundText}>{props?.item?.brand}</Text>
          <Text style={styles.foregroundText}>{`${props?.item?.model}, ${props?.item?.year}`}</Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.foregroundText}>{`${props?.item?.hourly_price}€`}</Text>
          <Text style={styles.backgroundText}>{'/ hour'}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#c8c8c8',
    borderRadius: 10,
    width: 325,
    height: 200,
    padding: 10,
    flexDirection: 'column',
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  availability: {
    width: 70,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#1fc51f',
  },
  availableText: {
    color: '#f6f6f6',
  },
  like: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  middle: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
  },
  carImage: { height: 110, width: '100%', resizeMode: 'contain' },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backgroundText: {
    fontSize: 14,
    fontWeight: 400,
    color: 'gray',
  },
  foregroundText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  right: {
    flexDirection: 'row',
    gap: 5,
    alignSelf: 'flex-end',
    justifyContent: 'center',
  },
  charge: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
